"use client";

import { useEffect } from "react";

export default function KakaoMap() {
  useEffect(() => {
    const initMap = () => {
      (window as any).kakao.maps.load(() => {
        const container = document.getElementById("kakao-map");
        if (!container) return;
        const position = new (window as any).kakao.maps.LatLng(37.5826, 127.0019);
        const map = new (window as any).kakao.maps.Map(container, {
          center: position,
          level: 3,
          draggable: true,
          scrollwheel: true,
        });
        const marker = new (window as any).kakao.maps.Marker({ position });
        marker.setMap(map);
        const info = new (window as any).kakao.maps.InfoWindow({
          content: '<div style="padding:8px;font-size:14px;font-weight:bold;">커튼콜 아트홀</div>',
        });
        info.open(map, marker);
      });
    };

    if ((window as any).kakao?.maps) {
      initMap();
      return;
    }

    if (document.getElementById("kakao-map-script")) return;

    const script = document.createElement("script");
    script.id = "kakao-map-script";
    script.src = `https://dapi.kakao.com/v2/maps/sdk.js?appkey=${process.env.NEXT_PUBLIC_KAKAO_MAP_KEY}&autoload=false`;
    script.async = true;
    script.onload = initMap;
    document.head.appendChild(script);
  }, []);

  return <div id="kakao-map" className="mt-4 h-96 w-full rounded border" />;
}