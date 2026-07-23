import { useEffect, useState } from "react";
import { donationStore } from "@/services/donationStore";

export function useDonations() {
  const [list, setList] = useState(() => donationStore.list());
  useEffect(() => {
    const refresh = () => setList(donationStore.list());
    refresh();
    return donationStore.subscribe(refresh);
  }, []);
  return list;
}

export function useDonationsLoading() {
  const [list, setList] = useState(() => donationStore.list());
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    const refresh = () => {
      if (mounted) {
        setList(donationStore.list());
        setIsLoading(false);
      }
    };

    // Simulate brief initial loading feel if list is being retrieved
    const timer = setTimeout(() => {
      refresh();
    }, 300);

    const unsubscribe = donationStore.subscribe(refresh);
    return () => {
      mounted = false;
      clearTimeout(timer);
      unsubscribe();
    };
  }, []);

  return { donations: list, isLoading };
}

export function useDonation(id) {
  const list = useDonations();
  return list.find((d) => d.id === id);
}
