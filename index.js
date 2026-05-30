const { Client, GatewayIntentBits } = require("discord.js");

const {
  joinVoiceChannel,
  createAudioPlayer,
  createAudioResource,
  AudioPlayerStatus
} = require("@discordjs/voice");

const gtts = require("node-gtts")("es");

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.GuildVoiceStates
  ]
});

let connection;
const player = createAudioPlayer();

client.once("clientReady", () => {
  console.log(`BOT ONLINE: ${client.user.tag}`);
});

function joinVC(channel) {

  connection = joinVoiceChannel({
    channelId: channel.id,
    guildId: channel.guild.id,
    adapterCreator: channel.guild.voiceAdapterCreator
  });

  connection.subscribe(player);

  console.log("ENTRÓ A LA LLAMADA");
}

function speak(text) {

  return new Promise((resolve) => {

    const stream = gtts.stream(text);

    const resource = createAudioResource(stream);

    player.play(resource);

    player.once(AudioPlayerStatus.Idle, () => {
      resolve();
    });

  });

}

client.on("messageCreate", async (message) => {

  if (message.author.bot) return;

  console.log("Mensaje:", message.content);

  // COMANDO PARA ENTRAR
  if (message.content === "!join") {

    const channel = message.member.voice.channel;

    if (!channel) {
      return message.reply("entra a una llamada primero");
    }

    joinVC(channel);

    return message.reply("me uní 😎");
  }

  // HABLAR
  if (connection) {
    await speak(`${message.author.username} dice ${message.content}`);
  }

});

client.login(process.env.TOKEN)