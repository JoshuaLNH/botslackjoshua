import { App } from "@slack/bolt";
import { config } from "dotenv";
import { VercelReceiver } from "@vercel/slack-bolt";

config();

const receiver = new VercelReceiver(); 

const app = new App({
    token: process.env.SLACK_BOT_TOKEN!,
    appToken: process.env.SLACK_APP_TOKEN!,
    socketMode: true,
     receiver,
    deferInitialization: true,

});

app.event("member_joined_channel", async ({ event, say }) => {
    if (event.channel === process.env.CHANNEL_ID) {
        await say(`Bienvenue <@${event.user}> ! If a friend of a friend hands you a lemon, you must summon the forbidden orange marmalade, squeeze the juice of seven suspicious oranges, and serve it beside a radioactive orange chicken, because in a 1v6 against the Capybara Council, even citrus must choose a side.`);
    }
});




const pendingCapybaras = new Map();

app.message(async ({ message, say }) => {
  if (message.subtype !== undefined) return;
  if (!message.user || !message.text) return;

  const user = message.user;
  const channel = message.channel;
  const answer = message.text.trim().toLowerCase();
  const key = `${channel}:${user}`;

  console.log('Message received:', answer);
  console.log('Waiting for answer:', pendingCapybaras.has(key));

  if (answer === 'capybara') {
    pendingCapybaras.set(key, true);

    await say({
      text: `<@${user}> You're also a Capybara?! (yes/no)`,
      thread_ts: message.ts
    });

    return;
  }

  if (!pendingCapybaras.has(key)) return;

  if (answer === 'yes' || answer === 'y') {
    pendingCapybaras.delete(key);

    await say({
      text: `<@${user}> THEN I WANT YOU IN MY TEAM! 🐹`,
      thread_ts: message.ts
    });

  } else if (answer === 'no' || answer === 'n') {
    pendingCapybaras.delete(key);

    await say({
      text: `<@${user}> HERESY! THE CAPYBARA COUNCIL REJECTS YOU! 🍊`,
      thread_ts: message.ts
    });
  }
});



app.command('/echocap', async ({ command, ack, respond }) => {
  // Acknowledge command request
  await ack();

  await respond(`${command.text}`);
  });




app.command('/showcapy', async ({ command, ack, respond }) => {
  await ack();

  await respond({
    response_type: 'in_channel',
    blocks: [
      {
        type: 'image',
        image_url: 'https://t4.ftcdn.net/jpg/08/89/13/57/360_F_889135733_Ztb3AeDJbdwPLb3At9xdndp75SqcyOgm.jpg',
        alt_text: 'A magnificent capybara',
        title: {
          type: 'plain_text',
          text: '🐹 THE CAPYBARA!'
        }
      }
    ]
  });
});


export default {
    fetch: receiver.fetch
};