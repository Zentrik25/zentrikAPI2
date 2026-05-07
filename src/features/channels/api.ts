import { apiClient } from "@/lib/api/client";
import type { SendTestMessageInput, SendTestMessageResponse } from "./types";

export const channelsApi = {
  sendTestMessage: (input: SendTestMessageInput) =>
    apiClient.post<SendTestMessageResponse>(
      "/api/v1/channels/whatsapp/send",
      input,
    ),
};
