import axios from 'axios';

export const SGSendMail = async (
  to: Array<{ email: string; name: string }>,
  from: { email: string; name: string },
  dynamic_template_data: any,
  template_id: string,
) => {
  const data = {
    personalizations: [
      {
        to: to,
        dynamic_template_data: dynamic_template_data,
      },
    ],
    from: from,
    template_id: template_id,
  };

  return new Promise((resolve, reject) => {
    axios
      .post('https://api.sendgrid.com/v3/mail/send', data, {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${process.env.SENDGRID_SEND_EMAIL_API_KEY}`,
        },
      })
      .then((res) => {
        resolve(true);
      })
      .catch((err) => {
        resolve(false);
      });
  });
};
