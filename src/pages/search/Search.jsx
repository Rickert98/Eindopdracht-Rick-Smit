import axios from 'axios';
import {useState, useEffect, useContext} from 'react';
import styles from './Search.module.css';
import {AuthContext} from "../../context/AuthContext.jsx";

import GameTile from '../../components/homepage_gametile/homepage_gametile.jsx';
import AddButton from "../../components/addButton/AddButton.jsx";
import ErrorMessage from '../../components/errorMessage/ErrorMessage.jsx';

import SearchFilters from '../../components/searchFilters/searchFilters.jsx'

function SearchPage () {
    /* =================== Set constants ============================================================================ */
    const API_URL_NOVI = `https://novi-backend-api-wgsgz.ondigitalocean.app/api/userLibrary`;
    const API_URL_RAWG = 'https://api.rawg.io/api/';
    const API_KEY_RAWG = import.meta.env.VITE_API_KEY;
    const { user } = useContext(AuthContext);

    const [searchResults, setSearchResults] = useState([]);
    const [searchQuery, setSearchQuery] = useState([]);
    const [searching, toggleSearching] = useState(false);
    const [noResults, toggleNoResults] = useState(Boolean);
    const [userLibrary, setUserLibrary] = useState([]);
    const [filterGenres, setFilterGenres] = useState([]);
    const [genres, toggleGenres] = useState(false);
    const [filterPlatforms, setFilterPlatforms] = useState([]);
    const [platforms, togglePlatforms] = useState(false);

    const [loading, toggleLoading] = useState(false);
    const [error, toggleError] = useState(false);

    /* =================== Refresh cycle ============================================================================ */
    useEffect (() => {
        toggleLoading(true);
        toggleError(false);
        const controller = new AbortController();

        /* ============================ Async functions ============================================================= */
        /* Fetch filters from RAWG. These will later be used for creating filter-buttons and setting filters */
        async function FetchFilters (endpoint, setState) {
            try {
                const response = await axios.get(`${API_URL_RAWG}${endpoint}`, {
                    params: {
                        key: API_KEY_RAWG,
                    },
                    signal: controller.signal,
                });

                setState(response.data.results);
                console.log("Succesfully received data from RAWG:", response.data.results);
            } catch (e){
                console.warn("RAWG api is not available");
                console.error(e);
                toggleError(true);
            }
            return function cleanup() {
                controller.abort();
            }
        }

        /* Fetch userlibrary to check if some games are allready owned by user. */
        async function fetchUserLibrary() {
            if (user !== null) {
                try {
                    const library = await axios.get(API_URL_NOVI, {
                        params: {
                            userId: user.id
                        },
                        headers: {
                            'novi-education-project-id': import.meta.env.VITE_NOVI_API_KEY,
                            'Content-Type': 'application/json',
                            'accept': '*/*',
                        },
                        signal: controller.signal,
                    });
                    setUserLibrary(library.data);
                    console.log(`De userlibrary bestaat uit: `);
                    console.log(library.data)
                } catch(e) {
                    console.error(e);
                    toggleError(true);
                }
                return function cleanup() {
                    controller.abort();
                }
            }
        }

        /* ============================ Call Async functions ======================================================== */
        /* ================================================== Fetch filters ========================================= */
        FetchFilters("genres", setFilterGenres);
        FetchFilters("platforms", setFilterPlatforms);

        /* ================================================== Fetch userlibrary ===================================== */
        fetchUserLibrary();

        toggleLoading(false);
    }, []);

    /* =================== Update cycle ============================================================================= */
    useEffect(() => {
        const controller = new AbortController();

        /* ============================ Async function ============================================================== */
        /* Fetch games from RAWG using selected filters */
        async function fetchGames () {

            /*  Handle change function creates an  object containing arrays for the filters.
                RAWG api doesn't understand that. Turn it into object key-value pairs.
            */

            /* Don't want to alter the searchQuery state because user might want to add/delete filters later */
            const query = {...searchQuery};

            for (const key in query) {

                /* If value of certain key is an array. Make an string of all elements in the array */
                if (Array.isArray(query[key])) {
                    query[key] = query[key].join(", ");

                    console.log("is array");

                    console.log(query);
                }
                /* If the object key is empty delete it. RAWG doesn't return data when an query parameter is empty */
                if (!query[key]) {
                    delete query[key];
                }
                console.log(key);
            }

            /* Try fetching games using the query */
            try {
                const response = await axios.get(`${API_URL_RAWG}games`, {
                    params: {
                        key: API_KEY_RAWG,
                        ...query,
                    },
                    signal: controller.signal,
                });
                if (response.data.results.length === 0) {
                    toggleNoResults(true);
                } else {
                    toggleNoResults(false);
                }
                setSearchResults(response.data.results);
                console.log("Succesfully received data from RAWG");
                console.log(response);
            } catch (e){
                console.error(e);
            } finally {
                /* Important! Set searching to false so it doesn't keep repeating */
                toggleSearching(false);
                console.log("hier zijn de results");
                console.log(searchResults);
            } return function cleanup() {
                controller.abort();
            }
        }

        /* ============================ Call Async function ========================================================= */
        /* Only fetchGames if searching is toggled to true */
        if (searching === true) {
            fetchGames ();
        }
        console.log('Searchquery is:', searchQuery)

    },[searching]);


    /* =================== Handle form change ======================================================================= */
    function handleChange (e) {
        const changedFieldName = e.target.name;

        /*
            If checkbox: add value of checkbox to the array of the filter.
            If filter doensn't exist yet, create empty array and add the value to it.
        */
        if (e.target.type === "checkbox") {
            const currentValue = searchQuery[changedFieldName] || [];
            const newValue = e.target.checked ?
                [...currentValue, e.target.value]
                : currentValue.filter((value) => value !== e.target.value);

            setSearchQuery({
                ...searchQuery,
                [changedFieldName]: newValue,
            });
        } else {
            setSearchQuery({
                ...searchQuery,
                [changedFieldName]: e.target.value,
            });
        }
    }
    /* =================== Handle visibility buttons of the filters ================================================= */
    /* When set to true it will show all the filters available. When set to false it will hide all the filters. */
    function visibilityFilters(state, toggleState) {
        event.preventDefault();
        state === true ? toggleState(false) : toggleState(true);
    }

    function search() {
        event.preventDefault();
        toggleSearching(true);
    }

    return (
        <>
            <div className={`inner-content-container ${styles['search-outer-container']}`}>
                <section className={styles['section-search']}>
                    <h1>Search Games</h1>
                    {
                        loading ? <p>Loading...</p> :
                            error === true ? <ErrorMessage message="Something went wrong with fetching data from external api. Searchfunction unavailable. Try again later"/> :
                                <>
                                    <form className={styles['search-form']}>
                                        <div>
                                            <label >
                                                <input
                                                    type="text"
                                                    name="search"
                                                    value={searchQuery.search}
                                                    onChange={handleChange}
                                                    placeholder="Search game title"
                                                    size="100"
                                                    className={styles['label-text']}
                                                />
                                            </label>
                                            <button
                                                className={styles['button-search']}
                                                onClick={(()=>{search()})}>
                                                Search
                                            </button>
                                        </div>

                                        {filterGenres &&
                                            (
                                                <>
                                                    <button
                                                        className={styles['button']}
                                                        onClick={(() => visibilityFilters(genres, toggleGenres))}
                                                    >
                                                        Genres:
                                                    </button>
                                                    <div className={styles['filter-wrapper']}>
                                                        {
                                                            genres === true &&
                                                            filterGenres.map((filter) => {
                                                                return (
                                                                    <SearchFilters
                                                                        key={`searchfilter-${filter.id}`}
                                                                        filterName={filter.name}
                                                                        value={filter.slug}
                                                                        inputName="genres"
                                                                        handleChange={handleChange}
                                                                        query={searchQuery.genres}
                                                                    />
                                                                )
                                                            })}
                                                    </div>
                                                </>
                                            )
                                        }
                                        {filterPlatforms &&
                                            (
                                                <>
                                                    <button
                                                        className={styles['button']}
                                                        onClick={(() => visibilityFilters(platforms, togglePlatforms))}
                                                    >
                                                        Platforms:
                                                    </button>
                                                    <div className={styles['filter-wrapper']}>
                                                        {
                                                            platforms === true &&
                                                            filterPlatforms.map((filter)=>{
                                                                return (
                                                                    <SearchFilters
                                                                        key={`searchfilter-${filter.id}`}
                                                                        filterName={filter.name}
                                                                        value={filter.id}
                                                                        inputName="platforms"
                                                                        handleChange={handleChange}
                                                                        query={searchQuery.platforms}
                                                                    />
                                                                )
                                                            })
                                                        }
                                                    </div>
                                                </>
                                            )
                                        }
                                    </form>

                                </>
                    }

                </section>
                <section className={styles['section-results']}>
                    {searchResults.length > 0 && (
                        <ul className="List-games-wrapper">
                            {searchResults.map((game) => {
                                return(
                                    <GameTile
                                        key={game.id}
                                        background_image={game.background_image}
                                        name={game.name}
                                        genres={game.genres[0]?.name}
                                        released={game.released}
                                        id={game.id}
                                    >
                                        <AddButton
                                            label={false}
                                            gameDetails={game}
                                            library={userLibrary}
                                        />
                                    </GameTile>
                                )
                            })}
                        </ul>
                    )}
                    {noResults === true &&
                        <div className={styles['no-results-wrapper']}>
                            <p className={styles['no-results']}>Your search yielded no results. Try different something different</p>
                        </div>
                    }
                </section>
            </div>
        </>

    )
}

export default SearchPage