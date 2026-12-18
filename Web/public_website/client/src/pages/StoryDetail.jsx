import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { getStoryBySlug } from "../api/api";
import StateMessage from "../components/StateMessage";
import { formatDate } from "../utils/format";

// key={slug} resets all state when the person opens another story
export default function StoryDetail() {
  const { slug } = useParams();
  return <StoryView key={slug} slug={slug} />;
}

function StoryView({ slug }) {
  const [story, setStory] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    let active = true;
    getStoryBySlug(slug)
      .then((data) => active && setStory(data))
      .catch((err) => {
        if (!active) return;
        if (err.response?.status === 404) setNotFound(true);
        else setError("Something went wrong while loading this story.");
      })
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [slug]);

  if (loading) return <StateMessage title="Loading story...">Please wait.</StateMessage>;
  if (notFound)
    return (
      <StateMessage title="Story not found">
        This story does not exist or was removed. <Link to="/stories">Back to stories</Link>
      </StateMessage>
    );
  if (error) return <StateMessage type="error" title="Something went wrong">{error}</StateMessage>;
  if (!story) return null;

  const paragraphs = (story.content || "").split(/\n{2,}/).filter(Boolean);

  return (
    <article className="story">
      <Link to="/stories" className="back">← Back to stories</Link>
      {story.category && <span className="tag">{story.category}</span>}
      <h1>{story.title}</h1>
      <div className="meta">
        {story.author && <span>By {story.author}</span>}
        <span>{formatDate(story.publishedAt)}</span>
      </div>
      {story.coverImage && <img className="story-cover" src={story.coverImage} alt={story.title} />}
      <div className="story-body">
        {paragraphs.length ? paragraphs.map((p, i) => <p key={i}>{p}</p>) : <p>{story.summary}</p>}
      </div>
    </article>
  );
}
