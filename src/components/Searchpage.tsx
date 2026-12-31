import { useSearchParams } from "react-router";
import { Listcards, NoCardsFound } from "./Listcards";
import { Listpictures, NoPicturesFound } from "./Listpictures";
import { Loading } from "./Loading";
import { ReloadAlert } from "./ReloadAlert";
import { Searchform } from "./Searchform";
import styles from "./Searchpage.module.css";
import { useSearchResults } from "@/hooks/analytics";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";
import { useSearchCards } from "@/hooks/useSearchCards";
import { useSearchPictures } from "@/hooks/useSearchPictures";
import { useTimedout } from "@/hooks/useTimedout";

export function Searchpage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const fromUrl = searchParams.get("s");
  let searchOn: "cards" | "pictures" = "cards";
  if (fromUrl === "pictures") {
    searchOn = "pictures";
  }

  const setSearchOn = (value: "cards" | "pictures") => {
    const sp = new URLSearchParams(searchParams);
    if (value === "pictures") {
      sp.set("s", value);
    } else {
      sp.delete("s");
    }
    setSearchParams(sp);
  };

  const q = searchParams.get("q") || "";

  const cardSearch = useSearchCards(q);
  const pictureSearch = useSearchPictures(q);
  useDocumentTitle("Search Chive");

  const isTimedOut = useTimedout(500);
  const showLoading =
    ((searchOn === "cards" && cardSearch.isPending) ||
      (searchOn === "pictures" && pictureSearch.isPending)) &&
    !isTimedOut;

  let count: number | null = null;
  if (searchOn === "cards") {
    count = cardSearch.data?.search?.count ?? null;
  } else if (searchOn === "pictures") {
    count = pictureSearch.data?.metadata.count ?? null;
  }
  useSearchResults({ q: q || null, count, searchOn });

  return (
    <div>
      {cardSearch.error && <ReloadAlert error={cardSearch.error} />}
      <Searchform />
      <fieldset className={styles.typeSelection}>
        {/* <legend>Search:</legend> */}
        <input
          type="radio"
          id="id_cards"
          name="search-on"
          checked={searchOn === "cards"}
          onChange={() => setSearchOn("cards")}
        />
        <label htmlFor="id_cards">
          Cards
          {cardSearch.data?.search && ` (${cardSearch.data.search.count})`}
        </label>
        <input
          type="radio"
          id="id_pictures"
          name="search-on"
          checked={searchOn === "pictures"}
          onChange={() => setSearchOn("pictures")}
        />
        <label htmlFor="id_pictures">
          Pictures
          {pictureSearch.data && ` (${pictureSearch.data.metadata.count})`}
        </label>
      </fieldset>
      {showLoading && <Loading />}

      {searchOn === "cards" && cardSearch.data && (
        <>
          {cardSearch.data.cards.length > 0 ? (
            <Listcards cards={cardSearch.data.cards} preloadCards={1} />
          ) : (
            <NoCardsFound />
          )}
        </>
      )}

      {pictureSearch.data && searchOn === "pictures" && (
        <>
          {pictureSearch.data.metadata.count > 0 ? (
            <Listpictures uri="" pictures={pictureSearch.data.pictures} />
          ) : (
            <NoPicturesFound />
          )}
        </>
      )}
    </div>
  );
}
