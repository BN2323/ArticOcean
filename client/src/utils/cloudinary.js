import axios from "axios";
import { api } from "@/lib/api";

export async function uploadToCloudinary(file, folder = "thumbnails") {
  const { data: sign } = await api.get("/cloudinary/signature", { params: { folder } });
  const formData = new FormData();
  formData.append("file", file);
  formData.append("api_key", sign.apiKey);
  formData.append("timestamp", sign.timestamp);
  formData.append("signature", sign.signature);
  formData.append("folder", folder);

  // Plain axios: our login token must not go to Cloudinary.
  const { data } = await axios.post(`https://api.cloudinary.com/v1_1/${sign.cloudName}/image/upload`, formData);
  return data.secure_url;
}
