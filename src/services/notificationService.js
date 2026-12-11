export async function configureNotifications() {
  if (!("Notification" in window)) {
    throw new Error("Notifications are not supported in this browser.");
  }

  const permission = await window.Notification.requestPermission();
  if (permission !== "granted") {
    throw new Error(
      permission === "denied"
        ? "Notifications are blocked in your browser settings."
        : "Notification permission was not granted.",
    );
  }
  return permission;
}

export function sendTestNotification() {
  if (!("Notification" in window)) {
    throw new Error("Notifications are not supported in this browser.");
  }
  if (window.Notification.permission !== "granted") {
    throw new Error("Enable notifications before sending a test alert.");
  }
  return new window.Notification("PulseCart", {
    body: "Your notifications are ready. Happy shopping!",
    icon: "./assets/pulsecart-mark.svg",
  });
}

export const notificationService = {
  configure: configureNotifications,
  sendTest: sendTestNotification,
};
