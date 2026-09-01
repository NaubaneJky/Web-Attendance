import { useState } from "react";

import AppRoutes from "./routes/AppRoutes";

import SplashScreen from "./components/SplashScreen";

import {
    AppDataProvider,
    useAppData
} from "./context/AppDataContext";


function AppContent() {

    const {
        loading,
        error
    } = useAppData();


    const [showSplash, setShowSplash] =
        useState(true);


    if (showSplash) {

        return (

            <SplashScreen
                loading={loading}
                error={error}
                onFinish={() =>
                    setShowSplash(false)
                }
            />

        );

    }


    return <AppRoutes />;

}


function App() {

    return (

        <AppDataProvider>

            <AppContent />

        </AppDataProvider>

    );

}


export default App;