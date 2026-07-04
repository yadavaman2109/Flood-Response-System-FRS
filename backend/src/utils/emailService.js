import nodemailer from 'nodemailer';

const createTransporter = () => {
  return nodemailer.createTransport({
    host: process.env.MAIL_HOST,
    port: parseInt(process.env.MAIL_PORT),
    secure: false,
    auth: {
      user: process.env.MAIL_USERNAME,
      pass: process.env.MAIL_PASSWORD
    },
    connectionTimeout: 5000,   // 5 s to connect
    greetingTimeout: 5000,     // 5 s for SMTP greeting
    socketTimeout: 10000       // 10 s for each socket op
  });
};

const FROM_EMAIL = process.env.MAIL_FROM;

export const sendWelcome = async (toEmail, name) => {
  try {
    const transporter = createTransporter();
    await transporter.sendMail({
      from: FROM_EMAIL,
      to: toEmail,
      subject: 'Welcome to Flood Rescue System',
      text: `Hi ${name},\n\nWelcome to the Flood Rescue System.\n\nYour account has been successfully created.\nYou can now report floods, request help, donate resources, and stay connected with rescue operations.\n\nTogether, we can help save lives during emergencies.\n\nStay safe.\n- Flood Rescue Team`
    });
  } catch (err) {
    console.error('Failed to send welcome email:', err.message);
  }
};

export const sendOTP = async (toEmail, otp) => {
  try {
    const transporter = createTransporter();
    await transporter.sendMail({
      from: FROM_EMAIL,
      to: toEmail,
      subject: 'Flood Rescue OTP',
      text: `Your OTP is: ${otp}\n\nThis OTP is valid for 15 minutes.\n\nIf you did not request this, please ignore this email.\n\n- Flood Rescue Team`
    });
  } catch (err) {
    console.error('Failed to send OTP email:', err.message);
  }
};

export const sendAcceptance = async (toEmail) => {
  try {
    const transporter = createTransporter();
    await transporter.sendMail({
      from: FROM_EMAIL,
      to: toEmail,
      subject: 'Donation Accepted',
      text: `Your donation has been accepted by the NGO.\n\nThank you for supporting flood relief efforts.\n\nYour contribution will help affected families receive essential resources.\n\nFlood Rescue System`
    });
  } catch (err) {
    console.error('Failed to send acceptance email:', err.message);
  }
};

export const sendDelivered = async (toEmail) => {
  try {
    const transporter = createTransporter();
    await transporter.sendMail({
      from: FROM_EMAIL,
      to: toEmail,
      subject: 'Donation Received',
      text: `Your donation has been received by the NGO.\n\nThank you for supporting flood relief efforts.\n\nYour contribution will help affected families receive essential resources.\n\nFlood Rescue System`
    });
  } catch (err) {
    console.error('Failed to send delivered email:', err.message);
  }
};
