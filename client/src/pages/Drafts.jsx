import { Link } from "react-router-dom";
import Column from "@/components/Column";
import DraftList from "@/components/DraftList";
import { Button } from "@/components/ui/button";
import { useTitle } from "@/hooks/use-title";

const Drafts = () => {
  useTitle("Drafts");
  return (
    <Column title="Drafts" back action={<Button asChild size="sm"><Link to="/write">New article</Link></Button>}>
      <DraftList />
    </Column>
  );
};

export default Drafts;
