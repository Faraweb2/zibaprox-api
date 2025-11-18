require('dotenv').config();
const express = require('express');
const axios = require('axios');

const app = express();
const PORT = process.env.PORT || 3000;

app.get('/', (req, res) => {
  res.send(`
    <h2>اتصال به فیسبوک</h2>
    <a href="https://www.facebook.com/v19.0/dialog/oauth?client_id=${process.env.APP_ID}&redirect_uri=${encodeURIComponent(process.env.REDIRECT_URI)}&scope=pages_show_list,pages_manage_metadata,pages_messaging">
      <button style="padding:10px 20px; background:#1877f2; color:white; border:none; border-radius:5px;">
        ورود با فیسبوک
      </button>
    </a>
  `);
});

app.get('/auth/facebook/callback', async (req, res) => {
  const { code } = req.query;
  if (!code) return res.status(400).send('کد ارسال نشده');

  try {
    const tokenRes = await axios.get(
      `https://graph.facebook.com/v19.0/oauth/access_token?` +
      `client_id=${process.env.APP_ID}&` +
      `client_secret=${process.env.APP_SECRET}&` +
      `redirect_uri=${encodeURIComponent(process.env.REDIRECT_URI)}&` +
      `code=${code}`
    );

    const shortToken = tokenRes.data.access_token;

    const longRes = await axios.get(
      `https://graph.facebook.com/v19.0/oauth/access_token?` +
      `grant_type=fb_exchange_token&` +
      `client_id=${process.env.APP_ID}&` +
      `client_secret=${process.env.APP_SECRET}&` +
      `fb_exchange_token=${shortToken}`
    );

    res.json({
      message: "✅ موفقیت‌آمیز!",
      shortLivedToken: shortToken,
      longLivedToken: longRes.data.access_token
    });

  } catch (err) {
    res.status(500).send(`<pre>${JSON.stringify(err.response?.data || err.message, null, 2)}</pre>`);
  }
});

app.get('/test', (req, res) => {
  res.json({ ok: true, time: new Date().toISOString() });
});

app.listen(PORT, () => {
  console.log(`🚀 در حال اجرا روی پورت ${PORT}`);
});