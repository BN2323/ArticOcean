import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

const BackButton = () => {
  const navigate = useNavigate();
  // Opened from a shared link there is nothing to go back to, so go home.
  const goBack = () => (window.history.state?.idx > 0 ? navigate(-1) : navigate("/"));
  return <Button variant="ghost" size="icon" aria-label="Back" onClick={goBack} className="h-11 w-11 [&_svg]:size-5"><ArrowLeft /></Button>;
};

export default BackButton;
