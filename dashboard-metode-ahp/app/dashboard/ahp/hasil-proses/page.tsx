"use client";

import useSWR from "swr";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import {
  BarChart,
  Bar,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";

const fetcher = (url: string) => fetch(url).then((res) => res.json());

const COLORS = [
  "#3b82f6",
  "#10b981",
  "#f59e0b",
  "#ef4444",
  "#6366f1",
  "#14b8a6",
];

function formatNumber(value: any, decimals = 4) {
  const n = Number(value);
  if (Number.isNaN(n)) return String(value ?? "");
  // jika integer, tampilkan tanpa titik desimal
  if (Number.isInteger(n)) return String(n);
  return n.toFixed(decimals);
}

function extractRow(rowObj: any) {
  // rowObj contoh: { "Cirimekar": [1, 0.1667, ...] }
  const entries = Object.entries(rowObj);
  if (entries.length === 0) return { name: "", values: [] as any[] };
  const [name, values] = entries[0];
  return { name, values: Array.isArray(values) ? values : [] };
}

export default function HasilProsesPage() {
  const { data, error, isLoading } = useSWR(
    "http://localhost:3000/api/ahp/pairwise/analyze-alternative-debug",
    fetcher
  );

  if (isLoading) return <p>Loading...</p>;
  if (error) return <p>Error loading data</p>;

  const results = data?.results ?? {};
  // jika results kosong
  if (!results || Object.keys(results).length === 0) {
    return <p>No results</p>;
  }

  return (
    <div className="space-y-8 px-4">
      <h1 className="text-2xl font-bold">📊 Hasil Proses AHP</h1>

      {Object.entries(results).map(([criterionId, result]: [string, any]) => {
        // safety: jika result tidak sesuai, skip
        if (!result) return null;

        // prepare weights data (pastikan weight number)
        const weightsData =
          Array.isArray(result.weights) && result.weights.length > 0
            ? result.weights.map((w: any) => ({
                alternative: w.alternative ?? String(w?.name ?? ""),
                weight: Number(w.weight ?? 0),
              }))
            : [];

        return (
          <Card key={criterionId} className="shadow-lg">
            <CardHeader>
              <CardTitle>Kriteria #{criterionId}</CardTitle>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="weights" className="w-full">
                <TabsList>
                  <TabsTrigger value="matrix">Matriks</TabsTrigger>
                  <TabsTrigger value="normalized">Normalized</TabsTrigger>
                  <TabsTrigger value="weights">Weights</TabsTrigger>
                  <TabsTrigger value="consistency">Konsistensi</TabsTrigger>
                </TabsList>

                {/* Matriks */}
                <TabsContent value="matrix">
                  <h3 className="font-semibold mb-2">Matriks Perbandingan</h3>
                  <div className="overflow-x-auto">
                    <Table>
                      {/* header: kolom kosong untuk nama alternatif + C1..Cn */}
                      {Array.isArray(result.matrix) &&
                        result.matrix.length > 0 && (
                          <TableHeader>
                            <TableRow>
                              <TableHead>Alternatif</TableHead>
                              {(() => {
                                const first = extractRow(result.matrix[0]);
                                const colCount = first.values.length;
                                return Array.from({ length: colCount }).map(
                                  (_, j) => (
                                    <TableHead key={j}>C{j + 1}</TableHead>
                                  )
                                );
                              })()}
                            </TableRow>
                          </TableHeader>
                        )}

                      <TableBody>
                        {Array.isArray(result.matrix) &&
                          result.matrix.length > 0 &&
                          result.matrix.map((rowObj: any, i: number) => {
                            const { name, values } = extractRow(rowObj);
                            return (
                              <TableRow key={i}>
                                <TableCell className="font-semibold">
                                  {name}
                                </TableCell>
                                {values.map((val: any, j: number) => (
                                  <TableCell key={j}>
                                    {formatNumber(val, 4)}
                                  </TableCell>
                                ))}
                              </TableRow>
                            );
                          })}
                      </TableBody>
                    </Table>
                  </div>
                </TabsContent>

                {/* Normalisasi */}
                <TabsContent value="normalized">
                  <h3 className="font-semibold mb-2">Normalized Matrix</h3>
                  <div className="overflow-x-auto">
                    <Table>
                      {Array.isArray(result.normalizedMatrix) &&
                        result.normalizedMatrix.length > 0 && (
                          <TableHeader>
                            <TableRow>
                              <TableHead>Alternatif</TableHead>
                              {(() => {
                                const first = extractRow(
                                  result.normalizedMatrix[0]
                                );
                                const colCount = first.values.length;
                                return Array.from({ length: colCount }).map(
                                  (_, j) => (
                                    <TableHead key={j}>C{j + 1}</TableHead>
                                  )
                                );
                              })()}
                            </TableRow>
                          </TableHeader>
                        )}

                      <TableBody>
                        {Array.isArray(result.normalizedMatrix) &&
                          result.normalizedMatrix.length > 0 &&
                          result.normalizedMatrix.map(
                            (rowObj: any, i: number) => {
                              const { name, values } = extractRow(rowObj);
                              return (
                                <TableRow key={i}>
                                  <TableCell className="font-semibold">
                                    {name}
                                  </TableCell>
                                  {values.map((val: any, j: number) => (
                                    <TableCell key={j}>
                                      {formatNumber(val, 4)}
                                    </TableCell>
                                  ))}
                                </TableRow>
                              );
                            }
                          )}
                      </TableBody>
                    </Table>
                  </div>
                </TabsContent>

                {/* Weights */}
                <TabsContent value="weights">
                  <h3 className="font-semibold mb-2">Bobot Alternatif</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Tabel Weights */}
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Alternatif</TableHead>
                          <TableHead>Weight</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {weightsData.map((w: any, i: number) => (
                          <TableRow key={i}>
                            <TableCell>{w.alternative}</TableCell>
                            <TableCell>{formatNumber(w.weight, 4)}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>

                    {/* Grafik */}
                    <div className="space-y-6">
                      <ResponsiveContainer width="100%" height={250}>
                        <BarChart data={weightsData}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="alternative" />
                          <YAxis />
                          <Tooltip
                            formatter={(value: any) =>
                              typeof value === "number"
                                ? formatNumber(value, 4)
                                : value
                            }
                          />
                          <Bar
                            dataKey="weight"
                            fill="#3b82f6"
                            radius={[6, 6, 0, 0]}
                          />
                        </BarChart>
                      </ResponsiveContainer>

                      <ResponsiveContainer width="100%" height={250}>
                        <PieChart>
                          <Pie
                            data={weightsData}
                            dataKey="weight"
                            nameKey="alternative"
                            outerRadius={100}
                            label={(entry) =>
                              `${entry.name}: ${formatNumber(entry.value, 4)}`
                            }
                          >
                            {weightsData.map((_: any, i: number) => (
                              <Cell key={i} fill={COLORS[i % COLORS.length]} />
                            ))}
                          </Pie>
                          <Tooltip
                            formatter={(value: any) =>
                              typeof value === "number"
                                ? formatNumber(value, 4)
                                : value
                            }
                          />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </TabsContent>

                {/* Konsistensi */}
                <TabsContent value="consistency">
                  <h3 className="font-semibold mb-2">Uji Konsistensi</h3>
                  <p>
                    λmax:{" "}
                    {formatNumber(
                      result.lambaMax ?? result.lambdaMax ?? "-",
                      4
                    )}
                  </p>
                  <p>CI: {formatNumber(result.CI ?? "-", 4)}</p>
                  <p>CR: {formatNumber(result.CR ?? "-", 4)}</p>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
