import * as idb from 'idb-keyval';

export type Service = {
  id: string;
  name: string;
  description: string;
  price: number;
  iconName: string;
};

export type AppConfig = {
  whatsappNumber: string;
};

export const defaultServices: Service[] = [
  { id: "1", name: "Video Call", description: "One-on-one private video call for 15 minutes. Pure conversation, no recording.", price: 250, iconName: "Video" },
  { id: "2", name: "Personal Voice Note", description: "A personalized audio message for you or a friend. Perfect for birthdays or motivation.", price: 200, iconName: "Mic" },
  { id: "3", name: "Private Voice Call", description: "A live voice-only call. Deep conversation, fully anonymous if you prefer.", price: 220, iconName: "Phone" },
  { id: "4", name: "Exclusive Styling Advice", description: "Get hair and fashion tips directly from me via a recorded video message.", price: 300, iconName: "Star" }
];

export const defaultConfig: AppConfig = {
  whatsappNumber: "1234567890"
};

export async function getServices(): Promise<Service[]> {
  const val = await idb.get('kyle_services');
  return val && val.length > 0 ? val : defaultServices;
}

export async function saveServices(services: Service[]) {
  await idb.set('kyle_services', services);
}

export async function getConfig(): Promise<AppConfig> {
  const val = await idb.get('kyle_config');
  return val ? val : defaultConfig;
}

export async function saveConfig(config: AppConfig) {
  await idb.set('kyle_config', config);
}
