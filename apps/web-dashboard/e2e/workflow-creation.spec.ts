import { test, expect } from '@playwright/test';

test.describe('Workflow Creation', () => {
  test.beforeEach(async ({ page }) => {
    // Navigate to login page
    await page.goto('/auth/login');
    
    // Login (assuming test user exists)
    await page.fill('input[type="email"]', 'test@example.com');
    await page.fill('input[type="password"]', 'password123');
    await page.click('button[type="submit"]');
    
    // Wait for redirect to workflows page
    await page.waitForURL('/workflows');
  });

  test('should create a new workflow', async ({ page }) => {
    // Navigate to new workflow page
    await page.click('text=Novo Workflow');
    await page.waitForURL('/workflows/new');

    // Fill workflow name
    await page.fill('input[placeholder*="nome"]', 'Test Workflow E2E');

    // Add a start node (should be there by default or add it)
    // Add an HTTP node
    await page.click('text=Requisição Web');
    
    // Wait for node editor panel
    await page.waitForSelector('text=Configurar Bloco', { timeout: 5000 });
    
    // Configure HTTP node
    await page.fill('input[placeholder*="api.github.com"]', 'https://api.github.com/users/octocat');
    
    // Save node configuration
    await page.click('button:has-text("Salvar")');

    // Save workflow
    await page.click('button:has-text("Salvar Workflow")');
    
    // Wait for success message or redirect
    await page.waitForTimeout(2000);
    
    // Verify workflow was created (check URL or page content)
    const url = page.url();
    expect(url).toMatch(/\/workflows\/[a-f0-9-]+/);
  });

  test('should validate workflow before saving', async ({ page }) => {
    await page.goto('/workflows/new');
    
    // Try to save without adding nodes
    await page.fill('input[placeholder*="nome"]', 'Invalid Workflow');
    await page.click('button:has-text("Salvar Workflow")');
    
    // Should show validation error
    await page.waitForTimeout(1000);
    // Check for error message (adjust selector based on actual implementation)
    const errorVisible = await page.locator('text=Workflow não possui blocos').isVisible().catch(() => false);
    expect(errorVisible).toBeTruthy();
  });

  test('should import a template', async ({ page }) => {
    // Navigate to templates page
    await page.goto('/workflows/templates');
    
    // Click on first template import button
    const firstTemplate = page.locator('button:has-text("Importar Template")').first();
    await firstTemplate.click();
    
    // Wait for redirect to workflow edit page
    await page.waitForURL(/\/workflows\/[a-f0-9-]+/, { timeout: 10000 });
    
    // Verify workflow was created
    const workflowName = await page.locator('h1').textContent();
    expect(workflowName).toContain('Template');
  });

  test('should configure schedule for workflow', async ({ page }) => {
    await page.goto('/workflows');
    
    // Click on first workflow edit button
    const firstEdit = page.locator('a:has-text("Editar")').first();
    await firstEdit.click();
    
    // Wait for edit page
    await page.waitForURL(/\/workflows\/[a-f0-9-]+/, { timeout: 5000 });
    
    // Find schedule config section
    const scheduleSection = page.locator('text=Configurações do Workflow');
    await scheduleSection.waitFor({ timeout: 5000 });
    
    // Change trigger type to schedule
    await page.selectOption('select', 'schedule');
    
    // Select a preset
    await page.selectOption('select[id="cron-preset"]', '0 9 * * *');
    
    // Save configuration
    await page.click('button:has-text("Salvar Configurações")');
    
    // Wait for success (check for alert or message)
    await page.waitForTimeout(1000);
  });

  test('should search and filter templates', async ({ page }) => {
    await page.goto('/workflows/templates');
    
    // Search for a template
    const searchInput = page.locator('input[placeholder*="Buscar"]');
    await searchInput.fill('email');
    
    // Wait for filtered results
    await page.waitForTimeout(500);
    
    // Verify results contain "email"
    const results = page.locator('[class*="Card"]');
    const count = await results.count();
    expect(count).toBeGreaterThan(0);
    
    // Clear search
    await searchInput.clear();
    await page.waitForTimeout(500);
  });
});
