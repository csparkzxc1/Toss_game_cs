import { create } from 'zustand';

type WalletStore = {
  gems: number;
  setGems: (n: number) => void;
  spend: (n: number) => boolean;
  add: (n: number) => void;
};

export const useWalletStore = create<WalletStore>((set, get) => ({
  gems: 50,
  setGems: (n) => set({ gems: n }),
  spend: (n) => {
    if (get().gems < n) return false;
    set({ gems: get().gems - n });
    return true;
  },
  add: (n) => set({ gems: get().gems + n }),
}));
