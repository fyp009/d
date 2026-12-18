import { useLocation } from 'react-router-dom';

const PAGES = {
  '/about': ['About', 'DoramaStream is a catalog of dramas and movies with watchlists and reviews.'],
  '/help': ['Help center', 'Open a title and pick an episode to watch. Log in to keep a watchlist and write reviews.'],
  '/privacy': ['Privacy', 'We store your username, email, watchlist and reviews to run your account.'],
  '/terms': ['Terms', 'Keep reviews respectful. Moderators may remove spam and abusive content.'],
};

export default function Info() {
  const [title, text] = PAGES[useLocation().pathname];
  return <div className="container section"><h1>{title}</h1><p className="muted">{text}</p></div>;
}
