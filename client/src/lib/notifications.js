import { useQuery } from "@tanstack/react-query";
import { api } from "./api";
import { useSession } from "./session";

export const unreadKey = (userId) => ["unread", userId];

// How many are new. Asks once a minute, and only while the tab is visible.
export const useUnreadCount = () => {
  const { isSignedIn, user } = useSession();
  const { data = 0 } = useQuery({
    queryKey: unreadKey(user?.id),
    queryFn: async () => (await api.get("/notifications/unread-count")).data.count,
    enabled: isSignedIn,
    refetchInterval: 60_000,
    retry: false,
  });
  return isSignedIn ? data : 0;
};
