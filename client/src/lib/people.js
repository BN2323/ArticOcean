import { changeItems } from "./paged";

// Shows a follow or unfollow everywhere this person is already on screen or cached.
export const patchFollow = (client, id, isFollowed) => {
  const patch = (person) => (person?.id === id ? { ...person, isFollowed } : person);
  const patchAuthor = (article) => ({ ...article, author: patch(article.author) });

  client.setQueriesData({ queryKey: ["articles"] }, (data) => changeItems(data, (items) => items.map(patchAuthor)));
  client.setQueriesData({ queryKey: ["article"] }, (article) => article && patchAuthor(article));
  client.setQueriesData({ queryKey: ["popular-writers"] }, (writers) => writers?.map(patch));
  client.setQueriesData({ queryKey: ["profile"] }, (person) =>
    person?.id === id && person.isFollowed !== isFollowed
      ? { ...patch(person), followers: Math.max(0, person.followers + (isFollowed ? 1 : -1)) }
      : person
  );
};
