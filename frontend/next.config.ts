import type { NextConfig } from "next";
 
const nextConfig: NextConfig = {
  reactCompiler: true,
 
  // npm run dev 는 localhost 로 들어올 때만 자바스크립트를 내려 줍니다.
  // 127.0.0.1 이나 다른 PC 의 IP 로 열어도 버튼이 동작하도록 허용해 둡니다.
  allowedDevOrigins: ["127.0.0.1", "192.168.*.*", "10.*.*.*"],
};
 
export default nextConfig;
