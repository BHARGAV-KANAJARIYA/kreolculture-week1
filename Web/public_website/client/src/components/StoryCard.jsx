import { Link } from "react-router-dom";
import { formatDate } from "../utils/format";

export default function StoryCard({ story }) {
  return (
    <article className="card">
      <Link to={`/stories/${story.slug}`} className="card-cover" aria-hidden="true" tabIndex={-1}>
        {story.coverImage ? (
          <img src={story.coverImage} alt="" loading="lazy" />
        ) : (
          <span>{story.title?.charAt(0)}</span>
        )}
      </Link>
      <div className="card-body">
        {story.category && <span className="tag">{story.category}</span>}
        <h2><Link to={`/stories/${story.slug}`}>{story.title}</Link></h2>
        <p>{story.summary}</p>
        <div className="meta">
          {story.author && <span>{story.author}</span>}
          <span>{formatDate(story.publishedAt)}</span>
        </div>
      </div>
    </article>
  );
}
