import { format } from "date-fns";
import { formatDate } from "@/utils/formatDate";

// Short on screen. The full date shows on hover.
const TimeAgo = ({ date }) =>
  date ? (
    <time dateTime={date} title={format(new Date(date), "d MMMM yyyy, HH:mm")} className="shrink-0 text-muted-foreground">
      {formatDate(date)}
    </time>
  ) : null;

export default TimeAgo;
