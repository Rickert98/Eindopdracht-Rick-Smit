import axios from 'axios';
import {useState, useEffect, useContext} from 'react';
import styles from './Search.module.css';
import mockGames from "../../constants/mockGames.json";
import {AuthContext} from "../../context/AuthContext.jsx";

import GameTile from '../../components/homepage_gametile/homepage_gametile.jsx';
import AddButton from "../../components/addButton/AddButton.jsx";

function SearchPage () {
    const API_URL_NOVI = `https://novi-backend-api-wgsgz.ondigitalocean.app/api/userLibrary`;
    const API_URL_RAWG = 'https://api.rawg.io/api/';
    const API_KEY_RAWG = import.meta.env.VITE_API_KEY;
    const { user } = useContext(AuthContext);

    const [searchResults, setSearchResults] = useState([]);
    const [searchQuery, setSearchQuery] = useState([]);
    const [userLibrary, setUserLibrary] = useState([]);
    const [filterGenres, setFilterGenres] = useState([]);
    const [filterPlatforms, setFilterPlatforms] = useState([]);


    const [newTest, setNewTest] = useState({});



    const [loading, toggleLoading] = useState(false);
    const [error, toggleError] = useState(false);

    useEffect (() => {
        toggleLoading(true);
        toggleError(false);
        const controller = new AbortController();

        /* Fetch platforms and genres on refresh. Use it for  */
        async function FetchFilters (endpoint, setState) {
            try {
                const response = await axios.get(`${API_URL_RAWG}${endpoint}`, {
                    params: {
                        key: API_KEY_RAWG,

                    },
                    signal: controller.signal,
                });

                /* If RAWG doesnt respond, switch to mockdata */
                if (response.status !== 200) {
                    throw new Error(`API error: ${response.status}`);
                }
                /* If no problem. Set state with the results */
                setState(response.data.results);
                console.log("Succesfully received data from RAWG");
            } catch (e){
                console.warn("RAWG api is not available, switching to mockdata");
                console.error(e);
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

        /* ==========          ==================================================================          ========== */
        FetchFilters("genres", setFilterGenres);
        FetchFilters("platforms", setFilterPlatforms);

        /* Finally fetch user library and set loading to false */
        fetchUserLibrary();
        toggleLoading(false);
    }, []);


    async function fetchGames () {


        try {
            const response = await axios.get(`${API_URL_RAWG}games`, {
                params: {
                    key: API_KEY_RAWG,
                    ...searchQuery,
                },
            });
            setSearchResults(response.data.results);
            console.log("Succesfully received data from RAWG");
            console.log(response);
        } catch (e){
            console.error(e);
        } finally {
            console.log("hier zijn de results");
            console.log(searchResults);
        }
    }

    function handleChange (e) {
        const changedFieldName = e.target.name;

        if (e.target.type === "checkbox") {
            const currentValue = searchQuery[changedFieldName] || [];
            const newValue = e.target.checked ? [...currentValue, e.target.value] : currentValue.filter((value) => value !== e.target.value);

            setSearchQuery({
                ...searchQuery,
                [changedFieldName]: newValue,
            });
        }

        console.log(searchQuery);
        console.log(filterGenres);
        console.log(filterPlatforms)
    }


    function Test (){
        console.log("testing");

        const query = {...searchQuery};

        for (const key in query) {
            if (Array.isArray(query[key])) {
                query[key] = query[key].join(", ");

                console.log("is array");

                console.log(query);
            } else {
                console.log("is geen array");
            }
            console.log(key);

        };
    }



    return (
        <>
            <button onClick={(()=>Test())}>Test</button>
            <section className={styles['section-search']}>
                <h1>Search Page</h1>
                <form>
                    {filterGenres &&
                        filterGenres.map((filter)=>{
                            return (
                                <label>
                                    {filter.name}
                                    <input
                                        type="checkbox"
                                        name="genres"
                                        id={`button-${filter.slug}`}
                                        value={filter.slug}
                                        onChange={handleChange}
                                    />
                                </label>
                            )
                        })
                    }
                    {filterPlatforms &&
                        filterPlatforms.map((filter)=>{
                            return (
                                <label>
                                    {filter.name}
                                    <input
                                        type="checkbox"
                                        name="platforms"
                                        id={`button-${filter.id}`}
                                        value={filter.id}
                                        onChange={handleChange}
                                    />
                                </label>
                            )
                        })
                    }
                </form>

                <button onClick={(()=>{fetchGames()})}>KLik mij</button>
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
                                        genres={game.genres[0].name}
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
            </section>
        </>

    )
}

export default SearchPage