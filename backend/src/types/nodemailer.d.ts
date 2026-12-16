// Render installs production deps only, so @types/nodemailer is missing there.
declare module 'nodemailer' {
  const nodemailer: any;
  export default nodemailer;
}
