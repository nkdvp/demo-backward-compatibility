Demo Backward Compatibility

This repository contains three practical demos I've put together to showcase different approaches to maintaining backward compatibility in real-world software development.
Getting Started

Prerequisites:

    Node.js and npm installed

For each demo (api-versioning, feature-flag, forward-only-recovery):

    1. Navigate to the demo's directory.

        cd api-versioning # or feature-flag, or forward-only-recovery

    2. Install backend dependencies.

        cd backend && npm install

    3. Install frontend dependencies.

        cd ../frontend && npm install

    4. Start the demo!Go back to the demo's root directory and run the startup script.

        cd .. ./start.sh

    5. The start.sh script will launch both the backend and frontend servers for you.


1. API Versioning Demo

My Take:

I've seen too many APIs break existing integrations because developers didn't consider backward compatibility. This demo shows the difference between a thoughtful evolution and a breaking change. The key takeaway? Always ask yourself: "Will this change break existing clients?" If the answer is yes, you need a versioning strategy.
How it works:

    V1: Returns all users as an array (no pagination)
    V2: Returns an array but supports ?page=1&limit=5 query params (backward compatible)
    V3: Wraps the response in an object with a 'data' property (breaking change)

How to Run

Navigate to the api-versioning directory and follow the Getting Started steps above.
2. Feature Flag Demo

My Take

Feature flags have completely changed how I approach releases. They let you deploy code without immediately exposing it to users, which means you can test in production safely. This demo shows a practical implementation of an admin panel to control these flags - something I wish I had when I first started working with feature flags.
How it works:

The demo consists of a control panel and a simulated user interface.

    Admin Panel: Control feature toggles and rollout percentages
        New Dashboard (OFF)
        Dark Mode (LIVE/ON)
        Beta API (50% ROLLOUT/OFF)
        Advanced Analytics (25% ROLLOUT/OFF)
    User Simulator: View how different users experience the application
    Quick Test: Test multiple user scenarios
    Live Preview: See the user interface with current feature settings

How to Run

Navigate to the feature-flag directory and follow the Getting Started steps above.
3. Forward-Only Recovery Demo

My Take

I once had to deal with a security vulnerability that required forcing all users to log out - the user backlash was intense. That's why I created this demo to show a better approach. Forward-only recovery lets you fix security issues without disrupting your users' experience. It's about gracefully migrating users to a safer state on their own terms, not yours.
How the Demo Works:

    Initial State: All tokens are version 1 (vulnerable but unknown)
    Discover Vulnerability: Admin discovers the vulnerability in version 1
    Upgrade Version: System upgrades to version 2 but doesn't force logout
    Gradual Migration: Users are migrated to version 2 when they:
        Make a new request
        Refresh their token
        Log in again
    Forward-Only Recovery: No mass logout, seamless user experience

How to Run

Navigate to the forward-only-recovery directory and follow the Getting Started steps above.