# Water Tracker

A simple mobile app built with React Native and Expo that helps you track your daily water intake. Tap to log each glass of water you drink and watch an animated water bottle fill up as you work toward your daily goal of 8 glasses. Progress is saved locally so it persists even if you close the app, and resets automatically at midnight each day.

## Instructions for Build and Use

Steps to build and/or run the software:

1. Clone or download the repository and navigate to the project folder
2. Run `npm install` to install all dependencies
3. Run `npx expo install @react-native-async-storage/async-storage` to install local storage support
4. Run `npx expo start` to start the development server
5. Press `i` for iOS simulator, `a` for Android emulator, or scan the QR code with the Expo Go app on your physical device

Instructions for using the software:

1. Open the app — your progress from today will automatically load if you've used it before
2. Tap **+ Add Glass** each time you drink a glass of water; the bottle will fill and the percentage will update
3. Tap **− Undo** if you accidentally logged a glass you didn't drink
4. Tap **Reset** to clear your progress for the day
5. Once you reach 8 glasses, the app will display a goal-reached message — come back tomorrow and it resets automatically

## Development Environment

To recreate the development environment, you need the following software and/or libraries with the specified versions:

* Node.js v18+
* Expo SDK 51+
* React Native 0.74+
* @react-native-async-storage/async-storage 1.23+
* Expo Go app (for physical device testing)

## Useful Websites to Learn More

I found these websites useful in developing this software:

* [Expo Documentation](https://docs.expo.dev)
* [React Native Documentation](https://reactnative.dev/docs/getting-started)
* [AsyncStorage Docs](https://react-native-async-storage.github.io/async-storage/docs/usage)
* [React Native Animated API](https://reactnative.dev/docs/animated)

## Future Work

The following items I plan to fix, improve, and/or add to this project in the future:

* [ ] Add a settings screen to allow the user to customize their daily glass goal
* [ ] Add a history screen showing a weekly or monthly log of daily intake
* [ ] Add a push notification reminder to drink water at set intervals throughout the day
