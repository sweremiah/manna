const configuredUrl = process.env.SITE_URL;

if (!configuredUrl) {
    throw new Error("Set SITE_URL to your website's public URL.");
}

export const siteUrl = new URL(configuredUrl).origin;
export const siteTitle = "Manna — Bible Reading Tracker";
export const siteDescription =
    "Track your Bible reading, build a daily reading streak, and bookmark " +
    "up to three books. Save your progress on your device and continue offline.";