import { useState } from "react";
import { Link } from "react-router-dom";
import ConfirmDelete from "@/components/ConfirmDelete";
import OptionsMenu, { DangerItem } from "@/components/OptionsMenu";
import { DropdownMenuItem } from "@/components/ui/dropdown-menu";

// For the writer only. Delete is one step away, so it isn't pressed by mistake.
const ArticleMenu = ({ id, onDelete }) => {
  const [confirming, setConfirming] = useState(false);
  return (
    <>
      <OptionsMenu label="Article options">
        <DropdownMenuItem asChild><Link to={`/write/${id}`}>Edit</Link></DropdownMenuItem>
        <DangerItem onSelect={() => setConfirming(true)}>Delete</DangerItem>
      </OptionsMenu>
      <ConfirmDelete thing="article" warning="Its comments and likes will be deleted too." onDelete={onDelete} open={confirming} onOpenChange={setConfirming} />
    </>
  );
};

export default ArticleMenu;
