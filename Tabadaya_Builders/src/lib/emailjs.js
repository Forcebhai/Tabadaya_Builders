import emailjs from "@emailjs/browser";

const notificationServiceId =
  import.meta.env.VITE_EMAILJS_NOTIFICATION_SERVICE_ID;

const autoReplyServiceId =
  import.meta.env.VITE_EMAILJS_AUTOREPLY_SERVICE_ID;

const notificationTemplateId =
  import.meta.env.VITE_EMAILJS_NOTIFICATION_TEMPLATE_ID;

const autoReplyTemplateId =
  import.meta.env.VITE_EMAILJS_AUTOREPLY_TEMPLATE_ID;

const publicKey =
  import.meta.env.VITE_EMAILJS_PUBLIC_KEY;

const wait = (ms) =>
  new Promise((resolve) => setTimeout(resolve, ms));

export async function sendMeetupEmails(templateParams) {
  const requiredValues = {
    notificationServiceId,
    autoReplyServiceId,
    notificationTemplateId,
    autoReplyTemplateId,
    publicKey,
  };

  const missing = Object.entries(requiredValues)
    .filter(([, value]) => !value)
    .map(([key]) => key);

  if (missing.length > 0) {
    console.error(
      "EmailJS configuration is incomplete. Missing:",
      missing.join(", ")
    );

    return {
      notificationSent: false,
      autoReplySent: false,
    };
  }

  let notificationSent = false;
  let autoReplySent = false;

  // Email 1: Send the booking details to your inbox.
  try {
    await emailjs.send(
      notificationServiceId,
      notificationTemplateId,
      templateParams,
      { publicKey }
    );

    notificationSent = true;
  } catch (error) {
    console.error("Admin notification failed:", error);
  }

  // EmailJS allows one send request per second.
  // Wait before making the second request.
  await wait(1100);

  // Email 2: Send the confirmation to the visitor.
  try {
    await emailjs.send(
      autoReplyServiceId,
      autoReplyTemplateId,
      templateParams,
      { publicKey }
    );

    autoReplySent = true;
  } catch (error) {
    console.error("Visitor auto-reply failed:", error);
  }

  return {
    notificationSent,
    autoReplySent,
  };
}
