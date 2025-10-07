import { config } from 'dotenv'
import { Telegraf,Markup } from 'telegraf'
import { message } from 'telegraf/filters'
import { PrismaClient } from './generated/prisma';
import { Keypair ,Connection} from '@solana/web3.js';
import { getBalance } from './solana';

const rpcUrl = process.env.RPC_URL;
if (!rpcUrl) {
  throw new Error('RPC_URL environment variable is not set');
}
const connection = new Connection(rpcUrl);

const prismaClient = new PrismaClient();



const KEYBOARD = Markup.inlineKeyboard([
    Markup.button.callback('Show Public Key', 'public_key'),
    Markup.button.callback('Show Private Key', 'private_key'),
    Markup.button.callback('Buy', 'buy')

])



// Load environment variables
config()

const token = process.env.TELEGRAM_BOT_TOKEN;
if (!token) {
  throw new Error('TELEGRAM_BOT_TOKEN environment variable is not set');
}
const bot = new Telegraf(token)
bot.start(async (ctx) => {
    const existingUser =await prismaClient.users.findFirst({
        where:{
            tgUserId:ctx.chat.id.toString()
        }
    })
    if(existingUser){
        const publicKey = existingUser.publicKey;
        const {empty,message} = await getBalance(publicKey.toString())
        
        let welcomeMessage = 'Welcome back to my Solana Bonk Bot!\n';
        if (empty) {
            welcomeMessage += 'Your wallet is currently empty. Please fund it to start trading.';
        } else {
            welcomeMessage += `Wallet Balance: ${message}`;
        }
        
        ctx.reply(welcomeMessage, {
            ...KEYBOARD
        })
    }else{
        const keypair = Keypair.generate();
        const publicKey = keypair.publicKey.toBase58();
        const privateKey = Buffer.from(keypair.secretKey).toString('base64');

        await prismaClient.users.create({
            data:{
                tgUserId:ctx.chat.id.toString(),
                publicKey,
                privateKey
            }
        })
        const key = keypair.publicKey.toString();
        ctx.reply('Welcome to my Solana Bonk Bot!\nYour new Solana wallet has been created.\nYour public key is: ' + key + '\nKeep your private key safe!',{
            ...KEYBOARD
        })
    }
});
bot.launch()


bot.action("public_key", ctx => {
    if (!ctx.chat) {
        return ctx.reply("Unable to retrieve your public key: chat context is missing.", {
            ...KEYBOARD
        });
    }
    prismaClient.users.findFirst({
        where: {
            tgUserId: ctx.chat.id.toString()
        }
    }).then(user => {
        if (user) {
            return ctx.reply(
                "Your public key is: " + user.publicKey, {
                    ...KEYBOARD
                }
            );
        } else {
            return ctx.reply("User not found.", {
                ...KEYBOARD
            });
        }
    });
});


bot.action("private_key", ctx => {
    if (!ctx.chat) {
        return ctx.reply("Unable to retrieve your public key: chat context is missing.", {
            ...KEYBOARD
        });
    }
    prismaClient.users.findFirst({
        where: {
            tgUserId: ctx.chat.id.toString()
        }
    }).then(user => {
        if (user) {
            return ctx.reply(
                "Your private key is: " + user.privateKey, {
                    ...KEYBOARD
                }
            );
        } else {
            return ctx.reply("User not found.", {
                ...KEYBOARD
            });
        }
    });
});


bot.action("buy", ctx => {
    return ctx.reply("What token mint do you want to buy?")
})