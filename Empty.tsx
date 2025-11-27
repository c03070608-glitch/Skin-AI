// 使用原生 alert 替代 sonner，避免模块缺失
const toast = (msg: string) => alert(msg);
import { cn } from "@/lib/utils";

// Empty component
export function Empty() {
  return (
    <div className={cn("flex h-full items-center justify-center")} onClick={() => toast('Coming soon')}>Empty</div>
  );
}