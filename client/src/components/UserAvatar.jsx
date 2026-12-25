import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

// People without a picture keep the same colour everywhere.
const TONES = ["bg-[#0A5F86] text-white", "bg-[#3BB3C3] text-[#0B2A45]", "bg-[#C93A54] text-white", "bg-[#F2B84B] text-[#0B2A45]", "bg-[#5B4B9A] text-white"];

// Decorative: always shown next to the person's name.
const UserAvatar = ({ user, className }) => (
  <Avatar className={cn("h-8 w-8", className)}>
    <AvatarImage src={user?.avatar || undefined} alt="" className="object-cover" />
    <AvatarFallback className={cn("font-bold", TONES[(user?.id ?? 0) % TONES.length])}>
      {user?.name?.charAt(0).toUpperCase() || "?"}
    </AvatarFallback>
  </Avatar>
);

export default UserAvatar;
