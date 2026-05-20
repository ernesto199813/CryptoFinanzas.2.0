import { connectorsForWallets } from "@rainbow-me/rainbowkit";
import { 
  injectedWallet,
  metaMaskWallet,
  braveWallet,
  rainbowWallet,
  coinbaseWallet,
  walletConnectWallet 
} from "@rainbow-me/rainbowkit/wallets";
import { createConfig, http } from "wagmi";
import { base, baseSepolia } from "wagmi/chains";

const projectId = process.env.NEXT_PUBLIC_WC_PROJECT_ID || "YOUR_PROJECT_ID";

const connectors = connectorsForWallets(
  [
    {
      groupName: 'Recomendados',
      wallets: [
        injectedWallet,
        metaMaskWallet,
        braveWallet,
        rainbowWallet,
        coinbaseWallet,
        walletConnectWallet
      ],
    },
  ],
  {
    appName: "Crypto Finanzas",
    projectId,
  }
);

export const config = createConfig({
  connectors,
  chains: [base, baseSepolia],
  transports: {
    [base.id]: http(),
    [baseSepolia.id]: http(),
  },
  ssr: true,
});
