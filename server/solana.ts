import { Keypair ,Connection, LAMPORTS_PER_SOL} from '@solana/web3.js';

const rpcUrl = process.env.RPC_URL;
if (!rpcUrl) {
  throw new Error('RPC_URL environment variable is not set');
}
const connection = new Connection(rpcUrl);

import { PublicKey } from '@solana/web3.js';

export async function getBalance(publicKey: string): Promise<{ empty: boolean, message: string }> {
    try {
        const balance = await connection.getBalance(new PublicKey(publicKey));
        if (balance > 0) {
            return {
                empty: false,
                message: `Balance retrieved successfully: ${balance / LAMPORTS_PER_SOL}`
            };
        } else {
            return {
                empty: true,
                message: 'Balance is zero'
            };
        }
    } catch (error) {
        return {
            empty: true,
            message: `Error retrieving balance: ${error}`
        };
    }
}