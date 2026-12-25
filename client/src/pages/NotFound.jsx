import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import Column from "@/components/Column";
import StateMessage from "@/components/StateMessage";

const NotFound = () => (
  <Column title="Page not found" back>
    <StateMessage title="This page doesn't exist" action={<Button asChild><Link to="/">Go to Home</Link></Button>}>
      Check the address, or go home to find something to read.
    </StateMessage>
  </Column>
);

export default NotFound;
