import settings from "./content/settings.json";

export const { role, description, statement, email, instagram } = settings;

export const emailLink = `mailto:${email}?subject=Hello%20Finn`;

export const instagramLink = `https://www.instagram.com/${instagram}/`;

export const shareImage = `/images/work/${settings.shareImage}`;
