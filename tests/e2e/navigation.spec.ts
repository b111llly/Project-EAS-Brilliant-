import { expect, test } from '@playwright/test';

test.describe('MultiRoute E2E (Mode Demo Offline & Lab EAS)', () => {
  test('T01 & Demo Mode: tombol nonaktif awal, jalankan Ordered & Greedy, cek hasil, lalu Reset', async ({
    page,
  }) => {
    await page.goto('/');

    // T01: Tombol proses nonaktif saat belum ada titik
    const orderedBtn = page.getByRole('button', {
      name: /Jalankan Sesuai Urutan/i,
    });
    const greedyBtn = page.getByRole('button', {
      name: /Jalankan Greedy Nearest Neighbor/i,
    });
    const compareBtn = page.getByRole('button', {
      name: /Bandingkan Kedua Mode/i,
    });

    await expect(orderedBtn).toBeDisabled();
    await expect(greedyBtn).toBeDisabled();
    await expect(compareBtn).toBeDisabled();

    // Beralih ke Mode Demo Offline (deterministik, tidak bergantung jaringan publik)
    await page.getByRole('button', { name: /Demo Offline/i }).click();
    await expect(page.getByTestId('demo-svg-graph')).toBeVisible();

    // Bandingkan kedua mode
    await compareBtn.click();

    // Verifikasi hasil: Ordered 9.00 km, Greedy 4.00 km, penghematan 55.56%
    await expect(
      page.getByRole('paragraph').filter({ hasText: /^9\.00 km$/ })
    ).toBeVisible();
    await expect(
      page.getByRole('paragraph').filter({ hasText: /^4\.00 km$/ })
    ).toBeVisible();
    await expect(page.getByText(/55\.56%/)).toBeVisible();
    await expect(
      page.getByText(/Jejak Langkah Greedy Nearest Neighbor/i)
    ).toBeVisible();

    // Reset menghapus hasil
    await page.getByRole('button', { name: /^Reset$/i }).click();
    await expect(
      page.getByRole('paragraph').filter({ hasText: /^9\.00 km$/ })
    ).not.toBeVisible();
    await expect(
      page.getByRole('paragraph').filter({ hasText: /^4\.00 km$/ })
    ).not.toBeVisible();
  });

  test('Halaman /lab dapat dibuka, menampilkan Dijkstra/BFS/DFS tanpa error', async ({
    page,
  }) => {
    await page.goto('/lab');
    await expect(
      page.getByRole('heading', { name: /Laboratorium Algoritma EAS/i })
    ).toBeVisible();

    // Ganti ke BFS dan cek Traversal Tree
    await page.getByLabel('Algoritma').selectOption('bfs');
    await expect(page.getByText(/Preorder:/i)).toBeVisible();
    await expect(page.getByText(/Postorder:/i)).toBeVisible();
  });
});
