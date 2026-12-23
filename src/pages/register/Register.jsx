import {useState} from 'react';
import axios from "axios";
import { useNavigate } from 'react-router-dom';
import profilePicture from '../../assets/robot-2-fill.png';
import ErrorMessage from '../../components/errorMessage/ErrorMessage.jsx';

function Register () {
    const navigate = useNavigate();
    /* Set States for the form and for errors */
    const [formState, setFormState] = useState({
        email: '',
        password: '',
        username: '',
        newsletter: false,
        picture: profilePicture,
        birthday: '',
        registered: new Date().toISOString().split('T')[0],

    });
    const [error, toggleError] = useState(false);
    const [loading, toggleLoading] = useState(false);

    function handleChange(e) {
        const changedFieldName = e.target.name;
        const newValue = e.target.type === "checkbox" ? e.target.checked : e.target.value;

        setFormState({
            ...formState,
            [changedFieldName]: newValue,
        })
    }

    /* function to post new user in NOVI api */
    async function formSubmit (e) {
        e.preventDefault();
        toggleError(false);
        toggleLoading(true);

        console.log(formState);

        /* Register new user with only the email and the password to the api/users endpoint, according to the api rules */
        try {
            const createUser = await axios.post(`https://novi-backend-api-wgsgz.ondigitalocean.app/api/users`,
                {
                    "email": `${formState.email}`,
                    "password": `${formState.password}`,
                    "roles": [
                        "user"
                    ],
                },
                {
                    headers: {
                        'novi-education-project-id': import.meta.env.VITE_NOVI_API_KEY,
                        'Content-Type': 'application/json',
                        'accept': '*/*',
                    }
                })
            console.log("New user succesfully created in NOVI api");
            console.log(createUser.data.id);

            const createUserProfile = await axios.post(`https://novi-backend-api-wgsgz.ondigitalocean.app/api/userProfile`, {
                'id': createUser.data.id,
                "username": `${formState.username}`,
                "newsletter": formState.newsletter,
                "birthday": formState.birthday,
                "registered": formState.registered
            },
                {
                    headers: {
                        'novi-education-project-id': import.meta.env.VITE_NOVI_API_KEY,
                        'Content-Type': 'application/json',
                        'accept': '*/*',
                    }
                })
            console.log("User profile succesfully created");
            console.log(createUserProfile);

            /* When new user succesfully registered.  Direct user to login page */
            navigate('/login');
            toggleLoading(false);
        } catch(e) {
            console.error(e);
            toggleError(true);
        }
    }

    return (
        <section>
            <form onSubmit={formSubmit}>
                <fieldset className="login-register-form">
                    <label className="login-register-label">
                        Email:
                        <input
                            type="email"
                            name="email"
                            value={formState.email}
                            onChange={handleChange}
                            required
                        />
                    </label>
                    <label className="login-register-label">
                        Wachtwoord:
                        <input
                            type='text'
                            name="password"
                            value={formState.password}
                            onChange={handleChange}
                            required
                        />
                    </label>
                    <label className="login-register-label">
                        Gebruikersnaam:
                        <input
                            type='text'
                            name="username"
                            value={formState.username}
                            onChange={handleChange}
                            required
                        />
                    </label>
                    <label className="login-register-label">
                        Geboortedatum:
                        <input
                            type='date'
                            name='birthday'
                            value={formState.birthday}
                            onChange={handleChange}
                            required
                        />
                    </label>
                    <label className="login-register-label">
                        Ik wil graag de nieuwsbrief ontvangen.
                        <input
                            type='checkbox'
                            name="newsletter"
                            value={formState.newsletter}
                            onChange={handleChange}
                        />
                    </label>
                    <button type='Submit'>Registreren</button>
                    {error === true && <ErrorMessage message="Something went wrong. Try again later."/>}
                    {loading === true && <p>Loading...</p>}
                </fieldset>
            </form>
        </section>
    )
}

export default Register