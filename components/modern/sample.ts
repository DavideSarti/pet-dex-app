import type { AnimalProfile } from "../gecko-dex/types"

export const DEFAULT_ANIMAL: AnimalProfile = {
  id: "1",
  dexNumber: 1,
  name: "MANGO",
  sex: "?",
  species: "LEOPARD GECKO",
  morph: "TANGERINE",
  born: "15/03/23",
  weight: "62",
  lastFeed: "2026-02-12",
  lastShed: "2026-01-28",
  healthLog: [
    { id: "1", type: "vet", text: "VET: 01/15 - CHECKUP OK" },
    { id: "2", type: "meds", text: "MEDS: None" },
    { id: "3", type: "vet", text: "VET: 06/20 - SHED ISSUE" },
    { id: "4", type: "meds", text: "MEDS: VIT-A DROPS x7D" },
    { id: "5", type: "vet", text: "VET: 12/02 - ALL CLEAR" },
    { id: "6", type: "meds", text: "MEDS: None" },
  ],
  prescriptions: [],
  weightHistory: [],
    image: "/images/gecko-normal.png",
}
