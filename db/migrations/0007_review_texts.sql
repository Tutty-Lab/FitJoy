-- What the client writes on the page /texte/ (api/texte.ts creates the same table on first use). Can be dropped once the texts are in the app.
create table if not exists review_texts (
  space text not null,
  id text not null,
  entry text not null,
  value text,
  updated_at bigint not null,
  primary key (space, id)
);
