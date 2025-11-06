'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import apiService from '@/lib/api/apiService';
import { Database, Code } from 'lucide-react';

interface Schema {
  data_type: string;
  title: string;
  description: string;
  schema_definition: any;
  detection_rules: any;
  priority: number;
  active: boolean;
}

export default function SchemasPage() {
  const [schemas, setSchemas] = useState<Schema[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadSchemas();
  }, []);

  const loadSchemas = async () => {
    try {
      const response = await apiService.getSchemaRegistry();
      setSchemas(response.schemas || []);
    } catch (error) {
      console.error('Failed to load schemas:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Schema Registry</h1>
        <p className="text-muted-foreground">
          Registered data schemas and type detection rules
        </p>
      </div>

      <div className="grid gap-4">
        {isLoading ? (
          <div className="text-center py-12 text-muted-foreground">
            Loading schemas...
          </div>
        ) : schemas.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            No schemas registered yet
          </div>
        ) : (
          schemas.map((schema) => (
            <Card key={schema.data_type}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <Database className="h-5 w-5" />
                      {schema.title}
                    </CardTitle>
                    <CardDescription>{schema.description}</CardDescription>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={schema.active ? "default" : "secondary"}>
                      {schema.active ? 'Active' : 'Inactive'}
                    </Badge>
                    <Badge variant="outline">Priority: {schema.priority}</Badge>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div>
                    <h4 className="text-sm font-medium mb-2">Detection Rules</h4>
                    <div className="flex flex-wrap gap-2">
                      {schema.detection_rules?.header_keywords?.map((kw: string) => (
                        <Badge key={kw} variant="secondary" className="text-xs">
                          {kw}
                        </Badge>
                      ))}
                    </div>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium mb-2">Schema Definition</h4>
                    <pre className="text-xs bg-muted p-2 rounded overflow-x-auto">
                      {JSON.stringify(schema.schema_definition, null, 2)}
                    </pre>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}

