import { ImageSourcePropType } from "react-native";

//gambiarra para justificar o uso do api.json que nasceu após eu descobrir sobre essa desgraça de require
//ideia cortesia de IA 
export const IMAGENS_LOCAIS: Record<string, ImageSourcePropType> = {
  "theman.jpeg": require("../../assets/images/theman.jpeg"),
  "kugo.jpeg": require("../../assets/images/kugo.jpeg"),
};

export function resolverImagem(chave: string): ImageSourcePropType | null {
  const chaveLimpa = chave?.trim();
  if (!chaveLimpa) return null;

  if (IMAGENS_LOCAIS[chaveLimpa]) {
    return IMAGENS_LOCAIS[chaveLimpa];
  }
  if (chaveLimpa.startsWith("http://") || chaveLimpa.startsWith("https://")) {
    return { uri: chaveLimpa };
  }
  return null;
}