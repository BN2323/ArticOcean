import { useState } from "react";
import { Link } from "react-router-dom";
import { MoreHorizontal } from "lucide-react";
import ConfirmDelete from "@/components/ConfirmDelete";
import MenuContent from "@/components/MenuContent";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

// For the writer only. Delete is one step away, so it isn't pressed by mistake.
const ArticleMenu = ({ id, onDelete }) => {
  const [confirming, setConfirming] = useState(false);
  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" aria-label="Article options" className="h-11 w-11 [&_svg]:size-5"><MoreHorizontal /></Button>
        </DropdownMenuTrigger>
        <MenuContent align="end" className="w-44">
          <DropdownMenuItem asChild><Link to={`/write/${id}`}>Edit</Link></DropdownMenuItem>
          <DropdownMenuItem onSelect={() => setConfirming(true)} className="text-destructive focus:text-destructive dark:text-like dark:focus:text-like">Delete</DropdownMenuItem>
        </MenuContent>
      </DropdownMenu>
      <ConfirmDelete thing="article" warning="Its comments and likes will be deleted too." onDelete={onDelete} open={confirming} onOpenChange={setConfirming} />
    </>
  );
};

export default ArticleMenu;
