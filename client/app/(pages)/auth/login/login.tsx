'use client';

import React, { useEffect, useState } from 'react';
import { TextField, Button, Typography, Link} from '@mui/material';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { signInWithEmailAndPassword, signInWithPopup, signOut } from 'firebase/auth';
import { auth, githubprovider, googleProvider } from '../../../firebase/firebase';
import { FcGoogle } from "react-icons/fc";
import { BsApple } from "react-icons/bs";
import './login.css';
import { useRouter } from 'next/navigation';
import { useSnackbar } from 'notistack';
import { useDispatch, useSelector } from 'react-redux';
import { AppDispatch, RootState } from '../../../redux/store';
import { googleLogin, loginUser } from '../../../redux/slices/authSlice';
import CircularProgress from '@mui/material/CircularProgress';


export default function Login() {
    const router = useRouter();
    const { enqueueSnackbar } = useSnackbar();
    const dispatch = useDispatch<AppDispatch>();
    const [showPassword, setShowPassword] = useState(false);
    const { loading, isLoggedIn, currentUser, error } = useSelector((state: RootState) => state.auth)

    useEffect(() => {
    if (currentUser && !error && isLoggedIn ) {
      
      router.push('/dashboard')
      enqueueSnackbar("Login Success!", { variant: "success" })
    }

    if (error) {
      enqueueSnackbar(error, { variant: "error" })
    }
  }, [currentUser, error])





    const singupschema = z.object({
        email: z.string().min(1, 'Email is required').email("Invalid email format."),
        password: z.string().trim().min(4, 'Password must be at least 4 characters'),
    });
    type loginInterface = z.infer<typeof singupschema>

    const { control, handleSubmit, formState: { errors } } = useForm<loginInterface>({
        resolver: zodResolver(singupschema),
        defaultValues: { email: '', password: '' },
    });

    const onSubmit = async (user: loginInterface) => {

        signInWithEmailAndPassword(auth, user.email, user.password)
            .then(async (userCredential) => {
                console.log(userCredential.user)
                const token = await userCredential.user.getIdToken()
                console.log("token is", token)
                const user = {
                    email: userCredential.user.email,
                    firebase_id: userCredential.user.uid,
                    token:token
                }
                try {
                    await dispatch(loginUser(user))

                } catch (error: any) {
                    console.log(error)
                    await signOut(auth);
                    enqueueSnackbar(error, { variant: "error" });
                }

            })
            .catch((error: any) => {
                const errorCode = error.code;
                const errorMessage = error.message;
                console.log(errorCode, errorMessage)
            });

    }

    const googleSign = async () => {
        try {
            const firebaseUser = (await signInWithPopup(auth, googleProvider)).user;
            console.log(firebaseUser)

            const token = await firebaseUser.getIdToken()
            const User = {
                email: firebaseUser.email,
                firebase_id: firebaseUser.uid,
                token: token
            }
            try {
                await dispatch(googleLogin(User))

            } catch (error: any) {
                await signOut(auth);
                enqueueSnackbar(error.message, { autoHideDuration: 3000 });

            }

        } catch (error: any) {
            console.log(error)
        }

    };
    return (
        <div className="login-page-container">

            <main className="login-card">
                <Typography variant="h2" className="login-heading">
                    Sign in
                </Typography>


                <Button
                    variant="outlined"
                    className="login-btn-secondary"
                    fullWidth
                    disabled={loading}
                    onClick={googleSign}
                >
                    <span style={{ marginRight: '10px' }}>
                        <FcGoogle size={25} />
                    </span>
                    Sign in with Google
                </Button>

                <div className="login-divider-container">
                    <div className="login-divider-line"></div>
                    <span className="login-divider-text">or</span>
                    <div className="login-divider-line"></div>
                </div>

                <form className="login-form" onSubmit={handleSubmit(onSubmit)}>
                    <Controller
                        name="email"
                        control={control}
                        render={({ field }) => (
                            <TextField
                                {...field}
                                error={!!errors.email}
                                helperText={errors.email?.message}
                                className="login-input-container"
                                label="Email or Phone"
                                variant="outlined"
                                autoComplete="username"
                            />
                        )}
                    />

                    <Controller
                        name="password"
                        control={control}
                        render={({ field }) => (
                            <TextField
                                {...field}
                                error={!!errors.password}
                                helperText={errors.password?.message}
                                className="login-input-container"
                                label="Password"
                                type={showPassword ? "text" : "password"}
                                variant="outlined"
                                autoComplete="current-password"
                                InputProps={{
                                    endAdornment: (
                                        <Button
                                            onClick={() => setShowPassword(p => !p)}
                                            sx={{ color: 'light blue', fontWeight: 'fontWeightBold' }}
                                        >
                                            {showPassword ? "Hide" : "Show"}
                                        </Button>

                                    )
                                }}
                            />
                        )}
                    />


                    <Button
                        type="submit"
                        variant="contained"
                        className="linkedin-btn-primary"
                        disableElevation
                        fullWidth
                        disabled={loading}

                    >
                        {loading ? <CircularProgress size={25} color='inherit' /> : "Sign in"}
                    </Button>
                </form>
            </main>

            <Typography className="login-footer-text">
               don't have a Account{' '}
                <Link href="/auth/signup" className="login-join-link">
                    sign up
                </Link>
            </Typography>
        </div>
    );
}