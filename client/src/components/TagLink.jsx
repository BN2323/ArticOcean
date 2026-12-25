import { Link } from "react-router-dom";

const TagLink = ({ name }) => (
  <Link to={`/explore?tag=${encodeURIComponent(name)}`} className="inline-block whitespace-nowrap py-2 rounded-sm font-medium text-link hover:underline">
    #{name}
  </Link>
);

export default TagLink;
