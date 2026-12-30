export default {
    async fetch(request, env) {
      const url = new URL(request.url);
  
      if (request.method === 'POST' && url.pathname === '/api/notify') {
        const { name, phone, course, time, message } = await request.json();
        const text =
          `🔔 New Consultation Request!\n\n` +
          `Name: ${name}\nPhone: ${phone}\nCourse: ${course}\nTime: ${time}\nMessage: ${message}`;
  
        const tgRes = await fetch(
          `https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ chat_id: env.TELEGRAM_CHAT_ID, text }),
          }
        );
        
        const tgData = await tgRes.json().catch(() => ({}));
        return new Response(
          JSON.stringify({ ok: tgRes.ok, tgStatus: tgRes.status, tgError: tgRes.ok ? undefined : tgData }),
          {
            status: tgRes.ok ? 200 : 502,
            headers: { 'Content-Type': 'application/json' },
          }
        );
      }
  
      return env.ASSETS.fetch(request);
    },
  };