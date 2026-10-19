// hooks/useHeartbeat.ts
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import apiClient from '@/lib/axios';
import { useBoothStore } from '@/stores/booth.store';

export function useHeartbeat() {
  const router = useRouter();
  const { isPaired, sequence, updateSequence, forceUnpair } = useBoothStore();

  useEffect(() => {
    if (!isPaired) return;

    const pingServer = async () => {
      try {
        const res = await apiClient.post('/kiosk/ping', {
          sequence,
        });

        if (res.status === 401 || res.status === 403) {
          forceUnpair();
          router.push('/kiosk');
          return;
        }

        if (res.status === 200) {
          const data = res.data;
          if (data.nextSequence) {
            updateSequence(data.nextSequence);
          }
        }
      } catch (error) {
        console.error("Gagal melakukan ping heartbeat:", error);
      }
    };

    const intervalId = setInterval(pingServer, 5000);

    return () => clearInterval(intervalId);
  }, [isPaired, sequence, updateSequence, forceUnpair, router]);
}