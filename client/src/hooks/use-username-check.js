import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";

const DELAY = 500; // after the last letter

// Turns false when the API can't look usernames up. Then forms only find out when they are sent.
let canAsk = true;

const isFree = async (username, signal) => {
  try {
    const { data } = await api.get("/user/username-available", { params: { username }, signal });
    return data.available;
  } catch (err) {
    if ([400, 404].includes(err.response?.status)) canAsk = false;
    throw err;
  }
};

const keyOf = (name) => ["username-free", name.toLowerCase()]; // the API ignores capital letters

// Says whether a username is free while it's being typed. current: the person's own, which is always fine.
// Only a help: someone else can take the name a moment later, so the API still decides when the form is sent.
export const useUsernameCheck = (username, current = "") => {
  const client = useQueryClient();
  const name = username.trim();
  const [settled, setSettled] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => setSettled(name), DELAY);
    return () => clearTimeout(timer);
  }, [name]);

  const isWorthAsking = name.length >= 3 && name.length <= 20 && name.toLowerCase() !== current.toLowerCase();
  const { data, isError } = useQuery({
    queryKey: keyOf(name),
    queryFn: ({ signal }) => isFree(name, signal),
    enabled: canAsk && isWorthAsking && settled === name,
    retry: false,
    staleTime: 60 * 1000,
  });

  return {
    problem: isWorthAsking && data === false ? `${name} is taken. Try another one.` : "",
    isFree: isWorthAsking && data === true,
    hint: !isWorthAsking || data === false ? "" : data ? `${name} is available` : canAsk && !isError ? "Checking..." : "",
    // Remembers a name the API refused, so it isn't sent again.
    markTaken: () => client.setQueryData(keyOf(name), false),
  };
};
