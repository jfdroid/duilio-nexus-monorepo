# @nexus/ui

Shared UI components for the Nexus monorepo, built with Shadcn/UI patterns and Radix UI primitives.

## Components

- **Button** - Versatile button component with multiple variants and sizes
- **Card** - Container component with header, content, and footer sections
- **Input** - Text input component with proper styling
- **Label** - Form label component
- **Badge** - Badge component for status indicators

## Usage

```tsx
import { Button, Card, CardHeader, CardTitle, CardContent } from '@nexus/ui';

function MyComponent() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Hello World</CardTitle>
      </CardHeader>
      <CardContent>
        <Button>Click me</Button>
      </CardContent>
    </Card>
  );
}
```

## Styling

This package uses Tailwind CSS with CSS variables for theming. Make sure to:

1. Import the base styles: `import '@nexus/ui/styles'`
2. Configure Tailwind CSS in your app with the required plugins
3. Define the CSS variables in your global CSS (see `src/styles/index.css`)

## Dependencies

- `@radix-ui/react-slot` - For composable components
- `class-variance-authority` - For variant management
- `clsx` & `tailwind-merge` - For class name utilities
