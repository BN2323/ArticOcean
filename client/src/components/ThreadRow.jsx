import { cn } from "@/lib/utils";

// A face on the left and words on the right. With `line`, a teal line runs down
// from the face to the next row, tying a post and its comments together.
const ThreadRow = ({ avatar, line = false, className, children }) => (
  <div className={cn("grid grid-cols-[2.5rem_minmax(0,1fr)] gap-x-3", className)}>
    <div className="flex flex-col items-center">
      {avatar}
      {line && <div aria-hidden="true" className="mt-2 w-0.5 flex-1 rounded-full bg-shoal" />}
    </div>
    <div className="min-w-0">{children}</div>
  </div>
);

export default ThreadRow;
